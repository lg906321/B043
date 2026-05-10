import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';
import { mailApi } from '../services/mailApi';

const CURRENT_USER_ID = 1;

export default function MailDetailScreen({ route, navigation }) {
  const { mail: initialMail } = route.params;
  const [mail, setMail] = useState(initialMail);
  const [loading, setLoading] = useState(false);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    markAsRead();
  }, []);

  const markAsRead = async () => {
    if (!mail.isRead) {
      try {
        const response = await mailApi.markAsRead(CURRENT_USER_ID, mail.id);
        if (response.code === 200) {
          setMail(prev => ({ ...prev, isRead: true }));
        }
      } catch (error) {
        console.error('Failed to mark as read:', error);
      }
    }
  };

  const handleClaim = async () => {
    if (mail.isClaimed || claiming) {
      return;
    }

    setClaiming(true);
    try {
      const response = await mailApi.claimAttachment(CURRENT_USER_ID, mail.id);
      if (response.code === 200) {
        setMail(prev => ({ ...prev, isClaimed: true, isRead: true }));
        Alert.alert('成功', '附件领取成功！');
      } else {
        Alert.alert('错误', response.message);
      }
    } catch (error) {
      Alert.alert('错误', '领取附件失败，请重试');
    } finally {
      setClaiming(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAttachmentType = (type) => {
    const typeMap = {
      gold: '金币',
      diamond: '钻石',
      item: '道具',
      hero: '英雄',
      skin: '皮肤',
      exp: '经验',
      stamina: '体力'
    };
    return typeMap[type] || type;
  };

  const getAttachmentIcon = (type) => {
    const iconMap = {
      gold: '💰',
      diamond: '💎',
      item: '🎁',
      hero: '🦸',
      skin: '👗',
      exp: '⭐',
      stamina: '⚡'
    };
    return iconMap[type] || '📦';
  };

  const renderAttachments = () => {
    if (!mail.attachments || mail.attachments.length === 0) {
      return null;
    }

    return (
      <View style={styles.attachmentsSection}>
        <Text style={styles.sectionTitle}>附件奖励</Text>
        <View style={styles.attachmentsGrid}>
          {mail.attachments.map((item, index) => (
            <View key={index} style={styles.attachmentItem}>
              <Text style={styles.attachmentIcon}>
                {getAttachmentIcon(item.type)}
              </Text>
              <Text style={styles.attachmentName}>
                {item.name || getAttachmentType(item.type)}
              </Text>
              <Text style={styles.attachmentValue}>
                x{item.count || 1}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>{mail.title}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>发件人: {mail.sender}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>发送时间: {formatDate(mail.createdAt)}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>过期时间: {formatDate(mail.expireTime)}</Text>
        </View>
      </View>

      <View style={styles.contentCard}>
        <Text style={styles.sectionTitle}>邮件内容</Text>
        <Text style={styles.content}>{mail.content}</Text>
      </View>

      {mail.hasAttachment && renderAttachments()}

      {mail.hasAttachment && (
        <View style={styles.buttonSection}>
          {mail.isClaimed ? (
            <View style={[styles.button, styles.claimedButton]}>
              <Text style={styles.claimedText}>✓ 已领取</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.claimButton]}
              onPress={handleClaim}
              disabled={claiming}
            >
              {claiming ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.claimText}>🎁 领取附件</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}

      <View style={styles.buttonSection}>
        <TouchableOpacity
          style={[styles.button, styles.backButton]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>返回</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  headerCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  metaRow: {
    marginBottom: 8,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
  },
  contentCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  content: {
    fontSize: 15,
    color: '#444',
    lineHeight: 24,
  },
  attachmentsSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  attachmentsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  attachmentItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 16,
    marginRight: '3%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
  },
  attachmentIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  attachmentName: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  attachmentValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  buttonSection: {
    marginBottom: 16,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimButton: {
    backgroundColor: '#FF6B6B',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  claimText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  claimedButton: {
    backgroundColor: '#E8E8E8',
  },
  claimedText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
  },
  backButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  backText: {
    fontSize: 16,
    color: '#666',
  },
});
